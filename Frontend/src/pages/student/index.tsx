// src/pages/student/index.tsx
import { Route, Routes } from "react-router-dom";
import { PortalStudent } from "./Portal";
import PageLayout from "../../layout/PageLayout";

export function StudentRouter() {
  return (
    <Routes>
      {/* A rota principal do estudante usa o PageLayout reutilizável */}
      <Route element={<PageLayout />}>
        <Route path="portal" element={<PortalStudent />} />
      </Route>
    </Routes>
  );
}
