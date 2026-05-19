import { faker } from '@faker-js/faker';
import { performance } from 'perf_hooks';

class DataGenerator {
  static generateUsers(count = 100) {
    const startTime = performance.now();
    
    const users = Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      name: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      address: {
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        zipCode: faker.location.zipCode(),
        country: faker.location.country()
      },
      avatar: faker.image.avatar(),
      createdAt: faker.date.past().toISOString(),
      updatedAt: faker.date.recent().toISOString(),
      isActive: faker.datatype.boolean(),
      // Node 22 specific metadata
      metadata: {
        generatedAt: new Date().toISOString(),
        nodeVersion: process.version
      }
    }));

    console.log(`Generated ${count} users in ${(performance.now() - startTime).toFixed(2)}ms`);
    return users;
  }

  // Using modern JavaScript features available in Node 22
  static async generateUsersAsync(count = 100) {
    return new Promise((resolve) => {
      // Use setImmediate for non-blocking generation
      setImmediate(() => {
        resolve(this.generateUsers(count));
      });
    });
  }

  static generateProducts(count = 200) {
    const startTime = performance.now();
    const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Beauty'];
    
    const products = Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: parseFloat(faker.commerce.price()),
      category: faker.helpers.arrayElement(categories),
      sku: faker.string.alphanumeric(8).toUpperCase(),
      stock: faker.number.int({ min: 0, max: 1000 }),
      images: Array.from({ length: 2 }, () => 
        faker.image.url({ width: 400, height: 400 })
      ),
      rating: faker.number.float({ min: 1, max: 5, fractionDigits: 1 }),
      reviews: faker.number.int({ min: 0, max: 500 }),
      createdAt: faker.date.past().toISOString(),
      updatedAt: faker.date.recent().toISOString(),
      isActive: faker.datatype.boolean(),
      metadata: {
        generatedAt: new Date().toISOString(),
        nodeVersion: process.version
      }
    }));

    console.log(`Generated ${count} products in ${(performance.now() - startTime).toFixed(2)}ms`);
    return products;
  }

  static generateOrders(count = 500, userIds = [], productIds = []) {
    const startTime = performance.now();
    const statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    
    // If no userIds or productIds provided, generate default ranges
    if (userIds.length === 0) {
      userIds = Array.from({ length: 100 }, (_, i) => i + 1);
    }
    if (productIds.length === 0) {
      productIds = Array.from({ length: 200 }, (_, i) => i + 1);
    }
    
    const orders = Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      userId: faker.helpers.arrayElement(userIds),
      items: Array.from({ length: faker.number.int({ min: 1, max: 5 }) }, () => ({
        productId: faker.helpers.arrayElement(productIds),
        quantity: faker.number.int({ min: 1, max: 10 }),
        price: parseFloat(faker.commerce.price())
      })),
      total: parseFloat(faker.commerce.price({ min: 20, max: 2000 })),
      status: faker.helpers.arrayElement(statuses),
      shippingAddress: {
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        zipCode: faker.location.zipCode(),
        country: faker.location.country()
      },
      createdAt: faker.date.past().toISOString(),
      updatedAt: faker.date.recent().toISOString(),
      metadata: {
        generatedAt: new Date().toISOString(),
        nodeVersion: process.version
      }
    }));

    console.log(`Generated ${count} orders in ${(performance.now() - startTime).toFixed(2)}ms`);
    return orders;
  }

  static generateWebhookEvent(type = 'user.created', data = {}) {
    return {
      id: faker.string.uuid(),
      type,
      timestamp: new Date().toISOString(),
      data,
      metadata: {
        source: 'mock-server',
        version: '1.0.0',
        nodeVersion: process.version
      }
    };
  }

  static generateBulkData(type, count) {
    switch (type) {
      case 'users':
        return this.generateUsers(count);
      case 'products':
        return this.generateProducts(count);
      case 'orders':
        return this.generateOrders(count);
      default:
        throw new Error(`Unknown data type: ${type}`);
    }
  }
}

export default DataGenerator; 