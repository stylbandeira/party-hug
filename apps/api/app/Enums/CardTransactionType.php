<?php

namespace App\Enums;

enum CardTransactionType: string
{
    case Credit = 'credit';
    case Consumption = 'consumption';
    case Refund = 'refund';
    case Adjustment = 'adjustment';
    case Payment = 'payment';
}
