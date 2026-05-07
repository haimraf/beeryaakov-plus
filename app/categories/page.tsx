import { redirect } from "next/navigation";

export default function CategoriesIndexRedirect() {
  redirect("/businesses");
}
