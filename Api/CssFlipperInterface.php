<?php

/**
 * Copyright © 2026 Studio Raz. All rights reserved.
 * See LICENSE for license details.
 */

declare(strict_types=1);

namespace SR\RtlCore\Api;

interface CssFlipperInterface
{
    /**
     * Mirror LTR CSS for RTL layouts. CSS that was already mirrored is returned unchanged.
     *
     * @param string $css
     * @param string[] $ignoredSelectors Regular expressions; matching rules are kept as authored
     * @param string[] $contentSelectors Regular expressions; matching rules are emitted once per direction
     * @param string|null $contentScope Selector of the element whose dir attribute picks the content direction
     * @return string
     * @throws \RuntimeException
     */
    public function flip(
        string $css,
        array $ignoredSelectors = [],
        array $contentSelectors = [],
        ?string $contentScope = null
    ): string;
}
