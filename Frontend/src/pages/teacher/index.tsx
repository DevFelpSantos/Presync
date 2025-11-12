import PageLayout from "../../layout/PageLayout";
import { Route, Routes } from "react-router-dom";
import { PortalTeacher } from "./Portal";
import { NewEvent } from "./NewEvent";

export function TeacherRouter() {
    return (
        <Routes>
            <Route element={<PageLayout />}>
                <Route path="portal" element={<PortalTeacher />} />
                <Route path="criar-evento" element={<NewEvent />} />
            </Route>
        </Routes>
    )
}
