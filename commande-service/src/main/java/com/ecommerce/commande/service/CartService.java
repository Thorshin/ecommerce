package com.ecommerce.commande.service;

import com.ecommerce.commande.model.Order;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class CartService {
    // Map<ProductId, Quantity>
    private final Map<String, Integer> cart = new ConcurrentHashMap<>();
    private final List<Order> orders = new CopyOnWriteArrayList<>();

    public Map<String, Integer> getCart() {
        return cart;
    }

    public int upsertCartItem(String productId, int quantity) {
        return cart.merge(productId, quantity, Integer::sum);
    }

    public void removeCartItem(String productId) {
        cart.remove(productId);
    }

    public void clearCart() {
        cart.clear();
    }

    public Order createOrder(List<Order.OrderItem> items) {
        double total = items.stream().mapToDouble(i -> i.getPrice() * i.getQuantity()).sum();
        Order order = new Order(
                "ord-" + UUID.randomUUID().toString().split("-")[0],
                items,
                total,
                "CREATED",
                java.time.Instant.now().toString());
        orders.add(order);
        return order;
    }

    public Order getOrder(String orderId) {
        return orders.stream().filter(o -> o.getId().equals(orderId)).findFirst().orElse(null);
    }
}
