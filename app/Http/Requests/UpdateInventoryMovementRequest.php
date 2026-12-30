<?php

namespace App\Http\Requests;

use Illuminate\Validation\Validator;

class UpdateInventoryMovementRequest extends InventoryMovementRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('inventory.update') === true;
    }

    public function withValidator(Validator $validator): void
    {
        parent::withValidator($validator);

        $validator->after(function (Validator $validator): void {
            $movement = $this->route('stockMovement');
            if ($movement !== null && $this->input('type') !== $movement->type->value) {
                $validator->errors()->add('type', 'Tipe mutasi stok tidak dapat diubah setelah dibuat.');
            }
        });
    }
}
