import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Login } from "../../pages/login";
import { StudentRouter } from "../../pages/student";
import { PrivateRoute } from "../PrivateRoute";
import { AuthProvider } from "../../contexts/AuthContext";
import { Welcome } from "../../pages/public";

export function MainRouter() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route
                        path="/welcome"
                        element={<PrivateRoute element={<Welcome />} />} />
                    <Route
                        path="/aluno/*"
                        element={<PrivateRoute roles={["ALUNO"]} element={<StudentRouter />} />}
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}