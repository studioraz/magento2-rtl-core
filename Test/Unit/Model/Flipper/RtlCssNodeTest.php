<?php

/**
 * Copyright © 2026 Studio Raz. All rights reserved.
 * See LICENSE for license details.
 */

declare(strict_types=1);

namespace SR\RtlCore\Test\Unit\Model\Flipper;

use Magento\Framework\Module\Dir;
use PHPUnit\Framework\TestCase;
use SR\RtlCore\Model\Flipper\RtlCssNode;

/**
 * Runs the real engine, so it needs Node.js.
 */
class RtlCssNodeTest extends TestCase
{
    public function testFlippedCssIsNotFlippedBack(): void
    {
        $flipped = $this->flipper()->flip('a { left: 0; }');

        self::assertStringContainsString('right: 0', $flipped);
        self::assertSame($flipped, $this->flipper()->flip($flipped));
    }

    public function testMissingNodeIsReported(): void
    {
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('no-such-node');

        $this->flipper('no-such-node')->flip('a { left: 0; }');
    }

    private function flipper(string $node = 'node'): RtlCssNode
    {
        $dir = $this->createMock(Dir::class);
        $dir->method('getDir')->willReturn(dirname(__DIR__, 4));

        return new RtlCssNode($dir, $node);
    }
}
