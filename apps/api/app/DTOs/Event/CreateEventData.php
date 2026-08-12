<?php

namespace App\DTOs\Event;

use App\Enums\EventPaymentMode;
use Carbon\CarbonImmutable;
use Illuminate\Http\UploadedFile;

final readonly class CreateEventData
{
    public function __construct(
        public string $name,
        public CarbonImmutable $startsAt,
        public CarbonImmutable $endsAt,
        public EventPaymentMode $paymentMode,
        public int $createdBy,
        public ?UploadedFile $image,
        public ?UploadedFile $coverImage,
    ) {}
}
