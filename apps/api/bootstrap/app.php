<?php

use App\Http\Middleware\ApplyImpersonationContext;
use App\Http\Middleware\EnsureCompanyOwnsEvent;
use App\Http\Middleware\EnsureOperatorOwnsCard;
use App\Http\Middleware\EnsureUserHasProfile;
use App\Http\Responses\ApiErrorResponse;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function (): void {
            require base_path('routes/reports.php');
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'impersonation.context' => ApplyImpersonationContext::class,
            'profile' => EnsureUserHasProfile::class,
            'owns.event' => EnsureCompanyOwnsEvent::class,
            'owns.card' => EnsureOperatorOwnsCard::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*'),
        );

        $exceptions->render(function (Throwable $exception, Request $request): ?JsonResponse {
            if (! $request->is('api/*')) {
                return null;
            }

            if ($exception instanceof ValidationException) {
                return ApiErrorResponse::make(
                    Response::HTTP_UNPROCESSABLE_ENTITY,
                    'The given data was invalid.',
                    $exception->errors(),
                );
            }

            if ($exception instanceof AuthenticationException) {
                return ApiErrorResponse::make(Response::HTTP_UNAUTHORIZED, 'Unauthenticated.');
            }

            if ($exception instanceof AuthorizationException) {
                return ApiErrorResponse::make(
                    Response::HTTP_FORBIDDEN,
                    $exception->getMessage() ?: 'This action is unauthorized.',
                );
            }

            if ($exception instanceof HttpExceptionInterface) {
                return match ($exception->getStatusCode()) {
                    Response::HTTP_UNAUTHORIZED => ApiErrorResponse::make(Response::HTTP_UNAUTHORIZED, 'Unauthenticated.'),
                    Response::HTTP_FORBIDDEN => ApiErrorResponse::make(
                        Response::HTTP_FORBIDDEN,
                        $exception->getMessage() ?: 'This action is unauthorized.',
                    ),
                    Response::HTTP_NOT_FOUND => ApiErrorResponse::make(Response::HTTP_NOT_FOUND, 'Resource not found.'),
                    Response::HTTP_INTERNAL_SERVER_ERROR => ApiErrorResponse::make(
                        Response::HTTP_INTERNAL_SERVER_ERROR,
                        'Internal server error.',
                    ),
                    default => null,
                };
            }

            return ApiErrorResponse::make(Response::HTTP_INTERNAL_SERVER_ERROR, 'Internal server error.');
        });
    })->create();
