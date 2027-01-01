import { Page } from "@/components/Frame";
import Link from "next/link";
export default function Missing() {
  return (
    <Page label="404" title="Page not found">
      <Link className="small" href="/">
        Back to Project Prime →
      </Link>
    </Page>
  );
}
