<?php

namespace App\Actions\Checkout;

use App\Enums\CheckoutSessionStatus;
use App\Models\CheckoutSession;
use Carbon\CarbonInterface;
use Illuminate\Validation\ValidationException;

final class ShowClientCheckoutSessionAction
{
    public function execute(string $token): CheckoutSession
    {
        $session = CheckoutSession::query()
            ->with(['order.company', 'order.event', 'order.items'])
            ->where('token_hash', hash('sha256', $token))
            ->firstOrFail();

        if ($session->getAttribute('status') === CheckoutSessionStatus::Completed) {
            throw ValidationException::withMessages(['checkout' => ['Este QR Code já foi utilizado.']]);
        }

        $expiresAt = $session->getAttribute('expires_at');
        if (! $expiresAt instanceof CarbonInterface) {
            throw new \LogicException('A expiração da sessão não está disponível.');
        }

        if ($session->getAttribute('status') !== CheckoutSessionStatus::Pending || $expiresAt->isPast()) {
            throw ValidationException::withMessages(['checkout' => ['Este QR Code expirou ou foi cancelado.']]);
        }

        return $session;
    }
}
