
import { ToastContainer } from "react-toastify"
import { MainRouter } from "./router/MainRouter"

export function App() {
  return (
    <>
      <MainRouter />
       <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
      />
    </>
  )
}



