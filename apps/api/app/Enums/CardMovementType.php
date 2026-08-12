<?php

namespace App\Enums;

enum CardMovementType: string
{
    case Credit = 'credit';
    case Consumption = 'consumption';
    case Payment = 'payment';
    case Adjustment = 'adjustment';
}
