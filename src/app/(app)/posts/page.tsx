import { redirect } from "next/navigation";

// Ancienne route du fil : le fil d'actualité vit désormais à la racine.
// Session lue par le layout : route bloquante assumée (cacheComponents).
export const instant = false;
export default function PostsPage() {
  redirect("/");
}
