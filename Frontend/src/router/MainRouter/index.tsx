import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Login } from "../../pages/Login";
import { StudentRouter } from "../../pages/student";

export function MainRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/student/*" element={<StudentRouter />} />
            </Routes>
        </BrowserRouter>
    )
}