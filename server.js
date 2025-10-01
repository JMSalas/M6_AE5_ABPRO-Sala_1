// EMS 6
import express from "express";
import { engine } from "express-handlebars";
import path from "path";
import { fileURLToPath } from "url";
import { ProductsAdmin } from "./classes/ProductsAdmin.js";

// Recrear __dirname para EMS 6
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 8080;

// Configuración del motor de vistas Handlebars
app.engine(
  ".hbs",
  engine({
    defaultLayout: "main", // El layout principal por defecto (ej. views/layouts/main.hbs)
    layoutsDir: path.join(__dirname, "views/layouts"), // Directorio de los layouts
    partialsDir: path.join(__dirname, "views/partials"), // Directorio de los partials
    extname: ".hbs", // La extensión de los archivos de plantilla
    //Helpers
    helpers: {
      actualYear() {
        const actualDate = new Date();
        return actualDate.getFullYear();
      },
    },
  })
);

// Motor Vistas
app.set("view engine", ".hbs"); // Establece handlebars como el motor de vistas
app.set("views", path.join(__dirname, "views")); // Establece el directorio raíz de las vistas

// Middleware contenido estático
app.use(express.static("public"));

// Middleware recibir JSON en req
app.use(express.json());

// Administrador Productos
const productFile = "products.json";
const productsAdmin = new ProductsAdmin(path.join(path.dirname(__filename), productFile));

// Rutas
app.route("/").get((req, res) => {
  res.redirect("/products");
});

app
  .route("/products")
  .get(async (req, res) => {
    try {
      const products = await productsAdmin.getProducts();
      res.status(200).render("products", {
        title: "StockMaster",
        products: products,
        pageScripts: ["scriptNavbar", "scriptProducts"],
      });    
    } catch (error) {
      // Captura el error, lo registra y envía una respuesta de error al cliente.
      console.error(`Al cargar lista productos:\n${error}`);
      res.status(500).json({message: "Error al cargar la lista de productos."});
    }
  })
  .post(async (req, res) => {
    try {
      // Los datos JSON ahora están disponibles en req.body
      const name = req.body.name;
      const price = req.body.price;
      const quantity = req.body.quantity;

      // Agrego nueva producto no a archivo .json de productos
      await productsAdmin.addProduct(name, price, quantity);

      // Si se agrega el nuevo producto, enviar la respuesta 204.
      res.sendStatus(204);  
    } catch (error) {
      // Captura cualquier error de addProduct (ej. si falla la escritura del archivo).
      console.error(`Al agregar producto:\n${error}`);
      res.status(500).json({ message: "Error al crear producto" });
    }
  });

app
  .route("/products/:id")
  .put(async (req, res) => {
    try {
      // Obtener el ID del parámetro de ruta.
      const productId = req.params.id;

      // Obtener los datos a actualizar del cuerpo de la petición.
      const newData = req.body;

      // Actualizar la producto.
      const success = await productsAdmin.updateProduct(productId, newData);

      if (success) {
        // Responder con el código estándar para PUT exitoso sin contenido.
        res.sendStatus(204); // 204 No Content
      } else {
        // Responder si el ID no se encontró (o hubo otro error de lógica).
        res.status(404).json({ message: `Producto con ID ${productId} no encontrado.` });
      }
    } catch (error) {
      // Capturar cualquier otro error (ej. problemas de E/S de archivo)
      console.error(`Al actualizar el producto ID ${req.params.id}:\n`, error);
      res.status(500).json({ message: "Error interno del servidor al actualizar producto." });
    }
  })
  .delete(async (req, res) => {
    try {
      // Obtener el ID del parámetro de ruta.
      const productId = req.params.id;

      // Eliminar Prodcuto
      const success = await productsAdmin.deleteProduct(productId);

      if (success) {
        // Responder con el código estándar para DELETE exitoso sin contenido.
        res.sendStatus(204); // 204 No Content
      } else {
        // Responder si el ID no se encontró
        res.status(404).json({ message: `Producto con ID ${productId} no encontrado.` });
      }      
    } catch (error) {
      // Capturar cualquier otro error (ej. problemas de E/S de archivo)
      console.error(`Al eliminar la producto ${req.params.id}:\n`, error);
      res.status(500).json({ message: "Error interno del servidor al eliminar producto." });
    }
  });

app.all("/{*ruta}", (req, res) => {
  const ruta = `http://localhost:${port}/${req.params.ruta}`;
  res.status(404);
  res.render("error", {
    title: `Error ${res.statusCode}`,
    ruta: ruta,
    errorCode: res.statusCode,
    pageScripts: ["scriptNavbar"],
  });
});

// Puerto
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});
