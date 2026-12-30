import type { Option } from '@/types/options';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export function AccessOptions({
    label,
    options,
    selected,
    error,
    onChange,
}: {
    label: string;
    options: Option[];
    selected: number[];
    error?: string;
    onChange: (ids: number[]) => void;
}) {
    return (
        <fieldset className="col-span-full grid gap-2">
            <legend className="text-sm font-medium">{label}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
                {options.map(({ id, name, label }) => (
                    <label
                        key={id}
                        className="flex min-h-10 items-center gap-2.5 rounded-lg border px-3 text-sm transition-colors hover:bg-muted/30"
                    >
                        <input
                            type="checkbox"
                            className="rounded border-input text-primary focus:ring-primary"
                            checked={selected.includes(id)}
                            onChange={(e) =>
                                onChange(
                                    e.target.checked
                                        ? [...selected, id]
                                        : selected.filter(
                                              (value) => value !== id,
                                          ),
                                )
                            }
                        />
                        {label ?? name}
                    </label>
                ))}
            </div>
            <InputError message={error} />
        </fieldset>
    );
}

type LabAccess = {
    laboratory_ids: number[];
    default_laboratory_id: number | null;
};
export function LaboratoryFields({
    laboratories,
    data,
    errors,
    onChange,
}: {
    laboratories: Option[];
    data: LabAccess;
    errors: Partial<Record<keyof LabAccess, string>>;
    onChange: (ids: number[], defaultId: number | null) => void;
}) {
    const { laboratory_ids: ids, default_laboratory_id: current } = data;
    return (
        <>
            <AccessOptions
                label="Akses Laboratorium"
                options={laboratories}
                selected={ids}
                error={errors.laboratory_ids}
                onChange={(next) =>
                    onChange(
                        next,
                        current !== null && next.includes(current)
                            ? current
                            : null,
                    )
                }
            />
            <div className="col-span-full grid gap-1.5">
                <Label>Laboratorium Default</Label>
                <Select
                    value={String(current ?? 'none')}
                    onValueChange={(val) =>
                        onChange(ids, val === 'none' ? null : Number(val))
                    }
                >
                    <SelectTrigger aria-label="Laboratorium Default">
                        <SelectValue placeholder="Pilih laboratorium default" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">Belum dipilih</SelectItem>
                        {laboratories
                            .filter((lab) => ids.includes(lab.id))
                            .map((lab) => (
                                <SelectItem key={lab.id} value={String(lab.id)}>
                                    {lab.name}
                                </SelectItem>
                            ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.default_laboratory_id} />
            </div>
        </>
    );
}
