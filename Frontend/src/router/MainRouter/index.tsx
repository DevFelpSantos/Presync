import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Login } from "../../pages/Login";

export function MainRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />
            </Routes>
        </BrowserRouter>
    )
}