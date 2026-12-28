<?php

/**
 * Copyright © 2026 Studio Raz. All rights reserved.
 * See LICENSE for license details.
 */

declare(strict_types=1);

namespace SR\RtlCore\Model\Flipper;

use Magento\Framework\Module\Dir;
use SR\RtlCore\Api\CssFlipperInterface;
use Symfony\Component\Process\Process;

/**
 * Runs the bundled RTLCSS build. Needs the node binary, but no npm packages.
 */
class RtlCssNode implements CssFlipperInterface
{
    private const TIMEOUT = 120;

    /**
     * Ends every flipped file. In production, merging feeds published files through the preprocessors again, and a
     * second flip would turn them back to LTR.
     */
    private const FLIPPED_MARKER = '/*! sr-rtl */';

    public function __construct(
        private readonly Dir $moduleDir,
        private readonly string $nodeBinary = 'node'
    ) {
    }

    /**
     * @inheritdoc
     */
    public function flip(
        string $css,
        array $ignoredSelectors = [],
        array $contentSelectors = [],
        ?string $contentScope = null
    ): string {
        if (trim($css) === '' || str_contains($css, self::FLIPPED_MARKER)) {
            return $css;
        }

        $process = new Process([$this->nodeBinary, $this->moduleDir->getDir('SR_RtlCore') . '/bin/flip.js']);
        $process->setTimeout(self::TIMEOUT);
        $process->setInput(json_encode([
            'css' => $css,
            'ignoreSelectors' => array_values($ignoredSelectors),
            'contentSelectors' => array_values($contentSelectors),
            'contentScope' => $contentScope,
        ], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        $process->run();

        if (!$process->isSuccessful()) {
            throw new \RuntimeException(sprintf(
                'RTL CSS conversion failed (is Node.js installed as "%s"?): %s',
                $this->nodeBinary,
                trim($process->getErrorOutput()) ?: 'exit code ' . $process->getExitCode()
            ));
        }

        return $process->getOutput() . self::FLIPPED_MARKER;
    }
}
