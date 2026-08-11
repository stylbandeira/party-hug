<?php

use App\Enums\UserStatus;
use App\Enums\UserType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('user_type')->default(UserType::Client->value)->after('password');
            $table->string('cpf', 11)->nullable()->after('user_type');
            $table->string('cnpj', 14)->nullable()->after('cpf');
            $table->string('phone', 20)->nullable()->after('cnpj');
            $table->string('status')->default(UserStatus::Active->value)->after('phone');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['user_type', 'cpf', 'cnpj', 'phone', 'status']);
        });
    }
};
