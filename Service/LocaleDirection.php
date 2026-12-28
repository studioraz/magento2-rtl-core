<?php

/**
 * Copyright © 2026 Studio Raz. All rights reserved.
 * See LICENSE for license details.
 */

declare(strict_types=1);

namespace SR\RtlCore\Service;

use Magento\Framework\Locale\ResolverInterface;

class LocaleDirection
{
    private const RTL_LANGUAGES = ['ar', 'fa', 'he', 'ur', 'yi'];

    public function __construct(private readonly ResolverInterface $localeResolver)
    {
    }

    /**
     * Whether a locale is written right to left. Without an argument, checks the current locale.
     */
    public function isRtl(?string $locale = null): bool
    {
        $language = \Locale::getPrimaryLanguage($locale ?? (string)$this->localeResolver->getLocale());

        return in_array($language, self::RTL_LANGUAGES, true);
    }
}
