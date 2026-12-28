import useProducts from '../features/products/useProducts';
export default function Catalog() {
  const { products, isLoading, error, retry } = useProducts();
  return (
    <section>
      {isLoading && <p>Loading...</p>}
      {error && (
        <div>
          <p role="alert">{`Error: ${error.message}`}</p>
          <button onClick={retry}>Retry</button>
        </div>
      )}
      <h2>Catalog</h2>

      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <h3>{product.title}</h3>

            <img src={product.image} alt={product.title} />
            <p>{product.category}</p>
            <p>{product.description}</p>
            <p>${product.price}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
