import type { FieldErrors, UseFormRegister } from "react-hook-form";

type Fields = { name: string; email: string; password: string };

export function AuthFields({ register, errors, registration }: {
  register: UseFormRegister<Fields>; errors: FieldErrors<Fields>; registration: boolean;
}) {
  return <>
    {registration ? <div className="form-field">
      <label htmlFor="name">Tên hiển thị</label>
      <input id="name" autoComplete="name" maxLength={100} {...register("name")} aria-describedby="name-error" aria-invalid={!!errors.name} />
      <span id="name-error" className="field-error" role="alert">{errors.name?.message}</span>
    </div> : null}
    <div className="form-field">
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="email" maxLength={254} {...register("email")} aria-describedby="email-error" aria-invalid={!!errors.email} />
      <span id="email-error" className="field-error" role="alert">{errors.email?.message}</span>
    </div>
    <div className="form-field">
      <label htmlFor="password">Mật khẩu</label>
      <input id="password" type="password" autoComplete={registration ? "new-password" : "current-password"} maxLength={128} {...register("password")} aria-describedby={registration ? "password-error password-hint" : "password-error"} aria-invalid={!!errors.password} />
      {registration ? <small id="password-hint">Từ 12 đến 128 ký tự. Cho phép dán và dùng trình quản lý mật khẩu.</small> : null}
      <span id="password-error" className="field-error" role="alert">{errors.password?.message}</span>
    </div>
  </>;
}
