<?php

namespace App\Enums;

enum EventPaymentMode: string
{
    case Prepaid = 'prepaid';
    case Postpaid = 'postpaid';
}
