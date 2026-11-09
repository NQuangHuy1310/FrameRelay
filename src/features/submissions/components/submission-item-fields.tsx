import {
  useFieldArray,
  type Control,
  type UseFormRegister,
} from "react-hook-form";
import { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import type { submissionFormSchema } from "../schemas";

type Values = z.input<typeof submissionFormSchema>;

export function SubmissionItemFields({
  index,
  label,
  control,
  register,
  removeItem,
}: {
  index: number;
  label: string;
  control: Control<Values>;
  register: UseFormRegister<Values>;
  removeItem: () => void;
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `items.${index}.ranges`,
  });
  return (
    <fieldset className="submission-item">
      <legend>Track {label}</legend>
      {fields.map((field, rangeIndex) => (
        <div key={field.id} className="range-entry">
          <div className="range-fields">
            {(["start", "end"] as const).map((side) => (
              <div className="form-field" key={side}>
                <label htmlFor={`send-${index}-${rangeIndex}-${side}`}>
                  {side === "start" ? "Từ frame" : "Đến frame"} · Track {label}{" "}
                  · range {rangeIndex + 1}
                </label>
                <input
                  id={`send-${index}-${rangeIndex}-${side}`}
                  type="number"
                  min={0}
                  max={2147483647}
                  {...register(`items.${index}.ranges.${rangeIndex}.${side}`, {
                    valueAsNumber: true,
                  })}
                />
              </div>
            ))}
          </div>
          {fields.length > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => remove(rangeIndex)}
            >
              Bỏ range {rangeIndex + 1} của Track {label}
            </Button>
          ) : null}
        </div>
      ))}
      <div className="role-controls">
        <Button
          type="button"
          variant="outline"
          disabled={fields.length >= 200}
          onClick={() => append({ start: 0, end: 0 })}
        >
          Thêm range của Track {label}
        </Button>
        <Button type="button" variant="outline" onClick={removeItem}>
          Bỏ Track {label}
        </Button>
      </div>
    </fieldset>
  );
}
