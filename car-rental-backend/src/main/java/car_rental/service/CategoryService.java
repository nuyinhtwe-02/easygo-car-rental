package car_rental.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import car_rental.dto.request.CategoryRequest;
import car_rental.dto.response.CategoryResponse;
import car_rental.model.Category;
import car_rental.repository.CategoryRepository;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryResponse createCategory(CategoryRequest request) {

        if (categoryRepository.existsByName(request.getCategoryName())) {
            throw new RuntimeException("Category already exists.");
        }

        String id = IdGenerator.simple("CAT", categoryRepository.count());
        Category category = Category.builder().id(id).name(request.getCategoryName()).isDeleted(false).build();
        categoryRepository.save(category);
        return mapToResponse(category);

    }

    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findByIsDeletedFalse().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public CategoryResponse getCategoryById(String id) {

        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        return mapToResponse(category);

    }

    public CategoryResponse updateCategory(String id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        if (category.getIsDeleted() == true) {
            throw new RuntimeException("Cateogry has been deleted.");
        }

        if (categoryRepository.existsByNameAndIsDeletedFalse(request.getCategoryName())) {
            throw new RuntimeException("New category name already exists.");
        }
        category.setName(request.getCategoryName());
        categoryRepository.save(category);
        return mapToResponse(category);

    }

    private CategoryResponse mapToResponse(Category category) {
        return CategoryResponse.builder().id(category.getId()).name(category.getName())
                .isDeleted(category.getIsDeleted()).build();
    }

    public CategoryResponse toggleActive(String id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found."));

        category.setIsDeleted(!category.getIsDeleted());
        categoryRepository.save(category);
        return mapToResponse(category);
    }

}
