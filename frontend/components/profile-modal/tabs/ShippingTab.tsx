import ShippingDetails from "./ShippingDetails";
import ProfileTabLayout from "../ProfileTabLayout";

type ShippingTabProps = {
  userId: string;
};

export default function ShippingTab({ userId }: ShippingTabProps) {
  return (
    <ProfileTabLayout>
      <ShippingDetails userId={userId} />
    </ProfileTabLayout>
  );
}
