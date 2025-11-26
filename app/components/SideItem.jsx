import Link from "next/link";

function SideItem({href, value}) {
  return (
    <Link href={href}>
      <li className="bg-neutral-950 p-1.5 mt-1.5 mb-1.5 rounded-sm">{value}</li>
    </Link>
  );
}

export default SideItem;
