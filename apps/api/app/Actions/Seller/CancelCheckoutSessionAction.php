<?php

namespace App\Actions\Seller;

use App\Enums\CheckoutSessionStatus;
use App\Models\CheckoutSession;
use App\Models\SellerOrder;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class CancelCheckoutSessionAction
{
    public function execute(CheckoutSession $session, User $seller): void
    {
        DB::transaction(function () use ($session, $seller): void {
            $locked = CheckoutSession::query()->with('order')->lockForUpdate()->findOrFail($session->getKey());
            $order = $locked->getRelation('order');
            abort_unless($order instanceof SellerOrder && (int) $order->getAttribute('seller_id') === (int) $seller->getKey(), 404);

            if ($locked->getAttribute('status') === CheckoutSessionStatus::Pending) {
                $locked->update([
                    'status' => CheckoutSessionStatus::Cancelled,
                    'cancelled_at' => now(),
                ]);
            }
        });
    }
}
