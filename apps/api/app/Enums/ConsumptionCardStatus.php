<?php

namespace App\Enums;

enum ConsumptionCardStatus: string
{
    case Active = 'active';
    case Blocked = 'blocked';
    case Closed = 'closed';
}
