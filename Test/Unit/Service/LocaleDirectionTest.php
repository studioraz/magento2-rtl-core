<?php

/**
 * Copyright © 2026 Studio Raz. All rights reserved.
 * See LICENSE for license details.
 */

declare(strict_types=1);

namespace SR\RtlCore\Test\Unit\Service;

use Magento\Framework\Locale\ResolverInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use SR\RtlCore\Service\LocaleDirection;

class LocaleDirectionTest extends TestCase
{
    #[DataProvider('locales')]
    public function testDirectionFollowsLanguage(string $locale, bool $expected): void
    {
        $resolver = $this->createMock(ResolverInterface::class);
        $resolver->method('getLocale')->willReturn($locale);
        $direction = new LocaleDirection($resolver);

        self::assertSame($expected, $direction->isRtl());
        self::assertSame($expected, $direction->isRtl($locale));
    }

    public function testGivenLocaleDoesNotTouchTheResolver(): void
    {
        $resolver = $this->createMock(ResolverInterface::class);
        $resolver->expects(self::never())->method(self::anything());

        self::assertTrue((new LocaleDirection($resolver))->isRtl('he_IL'));
    }

    public static function locales(): array
    {
        return [
            ['he_IL', true], ['ar_SA', true], ['ar_EG', true], ['fa_IR', true],
            ['en_US', false], ['fr_FR', false], ['fil_PH', false], ['', false],
        ];
    }
}
