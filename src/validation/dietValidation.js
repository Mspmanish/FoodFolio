import * as Yup from "yup";

export const dietSchema = Yup.object().shape({
  title: Yup.string().trim().min(2, "Title is too short").required("Title is required"),
  image: Yup.string().trim().required("Recipe image is required"),
  cuisine: Yup.string().trim().required("Cuisine is required"),
  difficulty: Yup.string().trim().required("Difficulty is required"),
  timeRequired: Yup.number()
    .typeError("Time must be a number")
    .integer("Time must be a whole number")
    .positive("Time must be greater than 0")
    .required("Time is required"),
  ingredients: Yup.array()
    .of(Yup.string().trim().required("Ingredient is required"))
    .min(1, "Add at least one ingredient"),
  instructions: Yup.string().trim().min(5, "Instructions are too short").required("Instructions are required"),
  days: Yup.array().of(Yup.string().trim()).min(1, "Select at least one day"),
});
