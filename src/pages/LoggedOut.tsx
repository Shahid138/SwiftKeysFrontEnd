import { ButtonLink } from "@/components/sk/Button";
import PageTitle from "@/components/sk/PageTitle";
import Keyboard from "@/features/keyboard/Keyboard";

const LoggedOut = () => (
  <div className="flex flex-1 flex-col justify-between gap-sk-lg">
    <div className="flex flex-1 flex-wrap items-center justify-between gap-x-12 gap-y-6">
      <PageTitle title="You're logged out">
        Your results are still saved on this device, and you can keep practicing without an account.
      </PageTitle>
      <div className="flex flex-wrap gap-sk-sm">
        <ButtonLink to="/type" size="lg">
          Keep typing
        </ButtonLink>
        <ButtonLink to="/signin" size="lg" variant="accent">
          Sign in again
        </ButtonLink>
      </div>
    </div>
    <Keyboard dimmed />
  </div>
);

export default LoggedOut;
