// admin/page.js - the old address now opens the work board
import { redirect } from "next/navigation";

export default function AdminPage() {
  redirect("/board");
}
