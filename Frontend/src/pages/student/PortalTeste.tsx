export function PortalTeste() {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-6xl font-bold">Teste</h1>
      <p className="text-2xl">Essa &eacute uma tela de teste.</p>
      <form className="w-full max-w-md space-y-8">
        <label className="block">
          <span className="block text-gray-700 text-sm font-bold mb-2">
            Nome
          </span>
          <input
            type="text"
            className="block w-full px-3 py-2 text-gray-700 border border-gray-300 rounded-md shadow"
            required
          />
        </label>
        <label className="block">
          <span className="block text-gray-700 text-sm font-bold mb-2">
            Email
          </span>
          <input
            type="email"
            className="block w-full px-3 py-2 text-gray-700 border border-gray-300 rounded-md shadow"
            required
          />
        </label>
        <button
          type="submit"
          className="w-full px-3 py-2 text-white bg-blue-600 rounded-md shadow"
        >
          Enviar teste
        </button>
      </form>
    </div>
  );
}
