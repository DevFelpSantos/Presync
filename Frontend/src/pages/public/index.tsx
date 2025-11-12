import { Route, Routes } from "react-router-dom";
import PageLayout from "../../layout/PageLayout";
import WelcomeContent from "./WelcomeContent";

export function Welcome() {
  return (
    <Routes>
      <Route element={<PageLayout />}>
        <Route index element={<WelcomeContent />} />
      </Route>
    </Routes>
  );
}

