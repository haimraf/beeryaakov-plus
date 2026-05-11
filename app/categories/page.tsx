import { permanentRedirect } from "next/navigation";

export default function CategoriesIndexRedirect() {
  permanentRedirect("/businesses");
}
