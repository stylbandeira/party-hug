<?php

namespace Tests\Unit\Rules;

use App\Models\User;
use App\Rules\UniqueDocument;
use App\Rules\ValidCnpj;
use App\Rules\ValidCpf;
use App\Services\Documents\DocumentNormalizer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Validator;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class DocumentRulesTest extends TestCase
{
    use RefreshDatabase;

    /** @return iterable<string, array{string}> */
    public static function validCpfs(): iterable
    {
        yield 'digits only' => ['52998224725'];
        yield 'formatted' => ['529.982.247-25'];
        yield 'another valid CPF' => ['11144477735'];
    }

    /** @return iterable<string, array{string}> */
    public static function invalidCpfs(): iterable
    {
        yield 'wrong check digit' => ['52998224724'];
        yield 'repeated digits' => ['11111111111'];
        yield 'wrong length' => ['5299822472'];
        yield 'letters only' => ['invalid'];
    }

    /** @return iterable<string, array{string}> */
    public static function validCnpjs(): iterable
    {
        yield 'digits only' => ['11222333000181'];
        yield 'formatted' => ['11.222.333/0001-81'];
        yield 'another valid CNPJ' => ['11444777000161'];
    }

    /** @return iterable<string, array{string}> */
    public static function invalidCnpjs(): iterable
    {
        yield 'wrong check digit' => ['11222333000180'];
        yield 'repeated digits' => ['11111111111111'];
        yield 'wrong length' => ['1122233300018'];
        yield 'letters only' => ['invalid'];
    }

    #[DataProvider('validCpfs')]
    public function test_valid_cpf_rule_accepts_valid_documents(string $cpf): void
    {
        $this->assertTrue(ValidCpf::isValid($cpf));
        $this->assertTrue(Validator::make(['cpf' => $cpf], ['cpf' => [new ValidCpf]])->passes());
    }

    #[DataProvider('invalidCpfs')]
    public function test_valid_cpf_rule_rejects_invalid_documents(string $cpf): void
    {
        $this->assertFalse(ValidCpf::isValid($cpf));
        $this->assertTrue(Validator::make(['cpf' => $cpf], ['cpf' => [new ValidCpf]])->fails());
    }

    #[DataProvider('validCnpjs')]
    public function test_valid_cnpj_rule_accepts_valid_documents(string $cnpj): void
    {
        $this->assertTrue(ValidCnpj::isValid($cnpj));
        $this->assertTrue(Validator::make(['cnpj' => $cnpj], ['cnpj' => [new ValidCnpj]])->passes());
    }

    #[DataProvider('invalidCnpjs')]
    public function test_valid_cnpj_rule_rejects_invalid_documents(string $cnpj): void
    {
        $this->assertFalse(ValidCnpj::isValid($cnpj));
        $this->assertTrue(Validator::make(['cnpj' => $cnpj], ['cnpj' => [new ValidCnpj]])->fails());
    }

    public function test_document_normalizer_removes_punctuation(): void
    {
        $this->assertSame('52998224725', DocumentNormalizer::normalize('529.982.247-25'));
        $this->assertSame('11222333000181', DocumentNormalizer::normalize('11.222.333/0001-81'));
        $this->assertNull(DocumentNormalizer::normalize('.../...-'));
    }

    public function test_unique_document_rules_compare_normalized_values(): void
    {
        $user = User::factory()->company()->create([
            'cpf' => '529.982.247-25',
            'cnpj' => '11.222.333/0001-81',
        ]);

        $duplicate = Validator::make(
            ['cpf' => '529.982.247-25', 'cnpj' => '11.222.333/0001-81'],
            ['cpf' => [UniqueDocument::cpf()], 'cnpj' => [UniqueDocument::cnpj()]],
        );
        $ignored = Validator::make(
            ['cpf' => '529.982.247-25', 'cnpj' => '11.222.333/0001-81'],
            ['cpf' => [UniqueDocument::cpf($user->id)], 'cnpj' => [UniqueDocument::cnpj($user->id)]],
        );

        $this->assertTrue($duplicate->fails());
        $this->assertArrayHasKey('cpf', $duplicate->errors()->toArray());
        $this->assertArrayHasKey('cnpj', $duplicate->errors()->toArray());
        $this->assertTrue($ignored->passes());
    }
}
