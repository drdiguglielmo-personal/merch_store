import Parse from '../config/parse';

// Order service for handling purchases
export const OrderService = {
  // Create a new order
  async createOrder(orderData) {
    const Order = Parse.Object.extend('Order');
    const order = new Order();
    
    order.set('items', orderData.items);
    order.set('totalAmount', orderData.totalAmount);
    order.set('customerName', orderData.customerName);
    order.set('customerEmail', orderData.customerEmail);
    order.set('shippingAddress', orderData.shippingAddress);
    order.set('status', 'pending');
    order.set('paymentStatus', orderData.paymentStatus || 'pending');
    
    try {
      await order.save();
      return order;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },

  // Get orders for a customer (by email)
  async getOrdersByEmail(email) {
    const Order = Parse.Object.extend('Order');
    const query = new Parse.Query(Order);
    query.equalTo('customerEmail', email);
    query.descending('createdAt');
    
    try {
      const results = await query.find();
      return results.map(order => ({
        id: order.id,
        items: order.get('items'),
        totalAmount: order.get('totalAmount'),
        status: order.get('status'),
        createdAt: order.get('createdAt'),
      }));
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  },
};

