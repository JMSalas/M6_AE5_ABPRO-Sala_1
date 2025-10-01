import { writeLocalFile, readLocalFile} from  '../utils/fileUtils.js';
import { Product } from './Product.js';

export class ProductsAdmin {
    constructor (path) {
        console.log("Nuevo ProductAdmin creado.")
        this.path = path;
    }
    
    async getProducts() {
        const products = await readLocalFile(this.path);
        if (products === null) {
            throw new Error('No se pudo cargar el archivo de productos.');
        }
        return products;
    }

    async setProducts(products) {
        const success = await writeLocalFile(this.path, products);
        if (!success) {
            throw new Error('No se pudo escribir el archivo de productos.');
        }
        return success;
    }
    
    async addProduct(name, price, quantity) {
        const products = await this.getProducts();
        let newID;

        if(products.length > 0) {
            // Encontrar el ID mas alto en caso que la lista este desordenada.
            const maxID = Math.max(...products.map(product => product.id));
            // Definir Proximo ID
            newID = maxID + 1;
        } else {
            // Si la lista está vacía, empezar en 1.
            newID = 1;
        }

        const newProduct = new Product(newID, name, price, quantity);
        
        products.push(newProduct);

        await this.setProducts(products);
        return newProduct;
    }

    async updateProduct(id, newData) {
        const products = await this.getProducts();
        const selectedProduct = products.find((product) => product.id == id);
        
        if (!selectedProduct)
            return false;

        selectedProduct.name = newData.name;
        selectedProduct.price = newData.price;
        selectedProduct.quantity = newData.quantity;
        
        await this.setProducts(products);
        return true;
    }

    async deleteProduct(id) {
        const products = await this.getProducts();
        const selectedIndex = products.findIndex((product) => product.id == id);

        if (selectedIndex === -1)
            return false;

        products.splice(selectedIndex, 1);
        await this.setProducts(products);
        return true;
    }
}