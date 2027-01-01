import { redirect } from "next/navigation";
export default function Hunters() {
  redirect("/leaderboards?category=wins&period=lifetime");
}
