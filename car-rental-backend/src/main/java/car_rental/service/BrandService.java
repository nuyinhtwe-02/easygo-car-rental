package car_rental.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import car_rental.dto.request.BrandRequest;
import car_rental.dto.response.BrandResponse;
import car_rental.model.Brand;
import car_rental.repository.BrandRepository;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BrandService {

    private final BrandRepository brandRepository;

    public BrandResponse createBrand(BrandRequest request) {
        if (brandRepository.existsByName(request.getName())) {
            throw new RuntimeException("Brand already exists.");
        }
        String id = IdGenerator.simple("BRD", brandRepository.count());
        Brand brand = Brand.builder().id(id).name(request.getName()).isDeleted(false).build();
        brandRepository.save(brand);
        return mapToResponse(brand);
    }

    public BrandResponse updateBrand(String id, BrandRequest request) {
        if (brandRepository.existsByNameAndIsDeletedFalse(request.getName())) {
            throw new RuntimeException("Brand already exists");
        }

        Brand brand = brandRepository.findById(id).orElseThrow(() -> new RuntimeException("Brand not found."));
        if (brand.getIsDeleted() == true) {
            throw new RuntimeException("Brand has been deactivated.");
        }
        brand.setName(request.getName());
        brandRepository.save(brand);
        return mapToResponse(brand);

    }

    public BrandResponse getBrandById(String id) {

        Brand brand = brandRepository.findById(id).orElseThrow(() -> new RuntimeException("Brand not found."));
        return mapToResponse(brand);

    }

    public List<BrandResponse> getAllBrands() {
        return brandRepository.findByIsDeletedFalse().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public BrandResponse toggleActive(String id) {
        Brand brand = brandRepository.findById(id).orElseThrow(() -> new RuntimeException("Brand not found."));

        brand.setIsDeleted(!brand.getIsDeleted());
        brandRepository.save(brand);
        return mapToResponse(brand);

    }

    public BrandResponse mapToResponse(Brand brand) {
        return BrandResponse.builder().id(brand.getId()).name(brand.getName()).isDeleted(brand.getIsDeleted()).build();
    }

}
