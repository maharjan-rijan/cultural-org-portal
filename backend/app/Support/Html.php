<?php

namespace App\Support;

/** Cleans text from the rich text editor: only bold, italic, underline, lists, paragraphs and two headings survive, with no attributes. */
final class Html
{
    private const ALLOWED = '<p><br><strong><b><em><i><u><ul><ol><li><h2><h3>';

    public static function clean(?string $html): ?string
    {
        if ($html === null || trim($html) === '') {
            return $html;
        }
        // Drop script / style blocks with their content first, then every tag that is not allowed.
        $html = preg_replace('#<(script|style|iframe|object)\b[^>]*>.*?</\1>#is', '', $html);
        $html = strip_tags($html, self::ALLOWED);
        // Remove all attributes (onclick, style, href...) from the tags that are left.
        $html = preg_replace('#<([a-z0-9]+)\b[^>]*?(/?)>#i', '<$1$2>', $html);

        return trim($html);
    }
}
