<?php

namespace App\Support;

final class Csv
{
    public static function text(string $value): string
    {
        return preg_match('/^[=+\-@]/', $value) === 1 ? "'{$value}" : $value;
    }
}
