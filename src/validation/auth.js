

import * as Yup from "yup";

const emailRegex = /^[^\s@]+@[^\s@]+\.[A-Za-z]{1,3}$/;

const emailField = Yup.string()
  .test("no-leading-space", "Email cannot start with space", (v) =>
    v ? v[0] !== " " : true
  )
  .test("no-spaces", "Email cannot contain spaces", (v) =>
    v ? !/\s/.test(v) : true
  )
  .matches(emailRegex, "Enter valid email (ex: abc@xyz.com)");

export const loginSchema = Yup.object().shape({
  email: emailField.required("Email required"),
  password: Yup.string().required("Password required"),
});

export const signupSchema = Yup.object().shape({
  image: Yup.string().required("Profile image is required"),
  name: Yup.string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .matches(/^[a-zA-Z ]+$/, "Only letters and spaces allowed")
    .required("Name is required"),

  email: emailField.required("Email is required"),

  password: Yup.string()
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()[\]{}\-_=+,.<>]).{8,}$/,
      "Min 8 chars, 1 upper, 1 lower, 1 number, 1 special char"
    )
    .required("Password required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Confirm password"),
});
