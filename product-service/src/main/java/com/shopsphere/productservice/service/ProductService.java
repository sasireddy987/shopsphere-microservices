
package com.shopsphere.productservice.service;

import com.shopsphere.productservice.dto.ProductRequest;
import com.shopsphere.productservice.dto.ProductResponse;
import com.shopsphere.productservice.entity.Product;
import com.shopsphere.productservice.exception.DuplicateSkuException;
import com.shopsphere.productservice.exception.ProductNotFoundException;
import com.shopsphere.productservice.repository.ProductRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // CREATE PRODUCT
    public ProductResponse createProduct(ProductRequest request) {

        if (productRepository.existsBySku(request.sku())) {
            throw new DuplicateSkuException(
                "SKU already exists: " + request.sku()
            );
        }

        Product product = new Product();

        product.setName(request.name());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setSku(request.sku());
        product.setCategory(request.category());
        product.setStockQuantity(request.stockQuantity());

        product.setActive(
            request.active() == null ? true : request.active()
        );

        Product savedProduct = productRepository.save(product);

        return toResponse(savedProduct);
    }

    // GET ALL PRODUCTS WITH SEARCH, FILTER AND PAGINATION
    @Transactional(readOnly = true)
    public Page<ProductResponse> getAllProducts(
            String search,
            String category,
            Pageable pageable) {

        boolean hasSearch =
            search != null && !search.isBlank();

        boolean hasCategory =
            category != null && !category.isBlank();

        Page<Product> products;

        if (hasSearch && hasCategory) {

            products = productRepository
                .findByNameContainingIgnoreCaseAndCategoryIgnoreCase(
                    search.trim(),
                    category.trim(),
                    pageable
                );

        } else if (hasSearch) {

            products = productRepository
                .findByNameContainingIgnoreCase(
                    search.trim(),
                    pageable
                );

        } else if (hasCategory) {

            products = productRepository
                .findByCategoryIgnoreCase(
                    category.trim(),
                    pageable
                );

        } else {

            products = productRepository.findAll(pageable);
        }

        return products.map(this::toResponse);
    }

    // GET PRODUCT BY ID
    @Transactional(readOnly = true)
    public ProductResponse getProductById(UUID id) {

        Product product = productRepository.findById(id)
            .orElseThrow(() ->
                new ProductNotFoundException(
                    "Product not found: " + id
                )
            );

        return toResponse(product);
    }

    // UPDATE PRODUCT
    public ProductResponse updateProduct(
            UUID id,
            ProductRequest request) {

        Product existing = productRepository.findById(id)
            .orElseThrow(() ->
                new ProductNotFoundException(
                    "Product not found: " + id
                )
            );

        if (productRepository.existsBySkuAndIdNot(
                request.sku(), id)) {

            throw new DuplicateSkuException(
                "SKU already exists: " + request.sku()
            );
        }

        existing.setName(request.name());
        existing.setDescription(request.description());
        existing.setPrice(request.price());
        existing.setSku(request.sku());
        existing.setCategory(request.category());
        existing.setStockQuantity(request.stockQuantity());

        if (request.active() != null) {
            existing.setActive(request.active());
        }

        Product updatedProduct = productRepository.save(existing);

        return toResponse(updatedProduct);
    }

    // DELETE PRODUCT
    public void deleteProduct(UUID id) {

        Product product = productRepository.findById(id)
            .orElseThrow(() ->
                new ProductNotFoundException(
                    "Product not found: " + id
                )
            );

        productRepository.delete(product);
    }

    // CONVERT ENTITY TO RESPONSE DTO
    private ProductResponse toResponse(Product product) {

        return new ProductResponse(
            product.getId(),
            product.getName(),
            product.getDescription(),
            product.getPrice(),
            product.getSku(),
            product.getCategory(),
            product.getStockQuantity(),
            product.getActive(),
            product.getCreatedAt()
        );
    }
}

