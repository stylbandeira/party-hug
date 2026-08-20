<?php

namespace App\Actions\Seller;

use App\Enums\CheckoutSessionStatus;
use App\Enums\SellerOrderStatus;
use App\Models\CheckoutSession;
use App\Models\SellerOrder;
use App\Models\User;
use App\Support\SellerEventSalesEligibility;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class CreateCheckoutSessionAction
{
    /** @return array{CheckoutSession, string} */
    public function execute(SellerOrder $order, User $seller): array
    {
        return DB::transaction(function () use ($order, $seller): array {
            $lockedOrder = SellerOrder::query()->lockForUpdate()->findOrFail($order->getKey());
            abort_unless((int) $lockedOrder->getAttribute('seller_id') === (int) $seller->getKey(), 404);
            abort_unless(
                $lockedOrder->event->assignedSellers()
                    ->where('users.id', $seller->getKey())
                    ->wherePivot('is_active', true)
                    ->exists(),
                404,
            );
            if (! SellerEventSalesEligibility::allows($lockedOrder->event)) {
                throw ValidationException::withMessages(['event' => ['O evento foi encerrado e não aceita novas cobranças.']]);
            }

            $orderExpiresAt = $lockedOrder->getAttribute('expires_at');
            if (! $orderExpiresAt instanceof CarbonInterface) {
                throw new \LogicException('A expiração do pedido não está disponível.');
            }
            if ($lockedOrder->getAttribute('status') !== SellerOrderStatus::PendingPayment || $orderExpiresAt->isPast()) {
                throw ValidationException::withMessages(['order' => ['O pedido não está disponível para checkout.']]);
            }

            $active = $lockedOrder->checkoutSessions()
                ->where('status', CheckoutSessionStatus::Pending)
                ->lockForUpdate()
                ->latest('id')
                ->first();

            $activeExpiresAt = $active?->getAttribute('expires_at');
            if ($active instanceof CheckoutSession && $activeExpiresAt instanceof CarbonInterface && $activeExpiresAt->isFuture()) {
                return [$active, (string) $active->getAttribute('token_ciphertext')];
            }

            if ($active instanceof CheckoutSession) {
                $active->update(['status' => CheckoutSessionStatus::Expired]);
            }

            $token = Str::random(64);
            $expiresAt = now()->addMinutes(5);
            if ($orderExpiresAt->isBefore($expiresAt)) {
                $expiresAt = $orderExpiresAt;
            }

            $session = $lockedOrder->checkoutSessions()->create([
                'public_id' => (string) Str::uuid(),
                'token_hash' => hash('sha256', $token),
                'token_ciphertext' => $token,
                'status' => CheckoutSessionStatus::Pending,
                'expires_at' => $expiresAt,
            ]);

            return [$session, $token];
        });
    }
}
