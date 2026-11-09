import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { z } from "zod";
import type { GroupDetail } from "@/features/groups/schemas";
import type { createJobSchema } from "../schemas";

type Values = z.input<typeof createJobSchema>;

export function JobFields({
  register,
  errors,
  group,
}: {
  register: UseFormRegister<Values>;
  errors: FieldErrors<Values>;
  group: GroupDetail;
}) {
  return (
    <>
      <label htmlFor="job-name">Tên Job</label>
      <input
        id="job-name"
        maxLength={150}
        {...register("name")}
        aria-describedby="job-name-error"
      />
      <span id="job-name-error" className="field-error" role="alert">
        {errors.name?.message}
      </span>
      <div className="range-fields">
        {(["frameStart", "frameEnd"] as const).map((field, index) => (
          <div className="form-field" key={field}>
            <label htmlFor={field}>
              {index === 0 ? "Frame đầu Job" : "Frame cuối Job"}
            </label>
            <input
              id={field}
              type="number"
              min={0}
              max={2147483647}
              {...register(field, { valueAsNumber: true })}
              aria-describedby={`${field}-error`}
            />
            <span id={`${field}-error`} className="field-error" role="alert">
              {errors[field]?.message}
            </span>
          </div>
        ))}
      </div>
      {(["annotatorId", "qcId"] as const).map((field) => (
        <div className="form-field" key={field}>
          <label htmlFor={field}>
            {field === "annotatorId" ? "Annotator của Job" : "QC của Job"}
          </label>
          <select
            id={field}
            {...register(field)}
            aria-describedby={`${field}-error`}
          >
            <option value="">Chọn thành viên</option>
            {group.members
              .filter((member) =>
                field === "annotatorId" ? member.annotator : member.qc,
              )
              .map((member) => (
                <option key={member.id} value={member.userId}>
                  {member.name}
                </option>
              ))}
          </select>
          <span id={`${field}-error`} className="field-error" role="alert">
            {errors[field]?.message}
          </span>
        </div>
      ))}
    </>
  );
}
