import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import type { createTrackSchema } from "../schemas";

type Values = z.input<typeof createTrackSchema>;

export function TrackRangeFields({
  control,
  register,
  errors,
  start,
}: {
  control: Control<Values, unknown, z.output<typeof createTrackSchema>>;
  register: UseFormRegister<Values>;
  errors: FieldErrors<Values>;
  start: number;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: "ranges" });
  return (
    <fieldset>
      <legend>Phạm vi Track tồn tại · gồm cả hai đầu</legend>
      {fields.map((field, index) => (
        <div key={field.id} className="range-entry">
          <div className="range-fields">
            {(["start", "end"] as const).map((side) => (
              <div className="form-field" key={side}>
                <label htmlFor={`range-${index}-${side}`}>
                  {side === "start" ? "Frame đầu" : "Frame cuối"} range{" "}
                  {index + 1}
                </label>
                <input
                  id={`range-${index}-${side}`}
                  type="number"
                  min={0}
                  max={2147483647}
                  {...register(`ranges.${index}.${side}`, {
                    valueAsNumber: true,
                  })}
                />
              </div>
            ))}
          </div>
          {errors.ranges?.[index] ? (
            <p role="alert" className="field-error">
              Kiểm tra lại range {index + 1}: frame phải nguyên, không âm và
              tăng dần.
            </p>
          ) : null}
          {fields.length > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => remove(index)}
            >
              Bỏ range {index + 1}
            </Button>
          ) : null}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={fields.length >= 200}
        onClick={() => append({ start, end: start })}
      >
        Thêm range
      </Button>
    </fieldset>
  );
}
