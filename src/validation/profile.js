import * as Yup from "yup";

export const profileSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .matches(/^[a-zA-Z ]+$/, "Only letters and spaces allowed")
    .required("Name is required"),

  phone: Yup.string()
    .required("Phone number is required")
    .matches(/^\d{10}$/, "Phone must be exactly 10 digits"),

  address: Yup.string()
    .trim()
    .max(120, "Address too long")
    .required("Address is required"),
});
