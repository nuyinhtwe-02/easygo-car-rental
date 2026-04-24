package car_rental.service;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

    private static final String BASE_UPLOAD_DIR =
            System.getProperty("user.dir") + "/uploads/";

    public String saveFile(MultipartFile file, String folder) throws IOException {
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(BASE_UPLOAD_DIR + folder);
        Files.createDirectories(uploadPath);
        Files.copy(file.getInputStream(), uploadPath.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/" + folder + "/" + fileName;
    }

    public String saveLicense(MultipartFile file, String side, String customerId) throws IOException {
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(BASE_UPLOAD_DIR + "licenses/" + customerId + "/" + side);
        Files.createDirectories(uploadPath);
        Files.copy(file.getInputStream(), uploadPath.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/licenses/" + customerId + "/" + side + "/" + fileName;
    }

    public Path loadFile(String folder, String fileName) {
        return Paths.get(BASE_UPLOAD_DIR + folder).resolve(fileName);
    }

    public void deleteFile(String filePath) throws IOException {
        Path path = Paths.get(BASE_UPLOAD_DIR + filePath.replace("/uploads/", ""));
        Files.deleteIfExists(path);
    }

    public String saveFileWithId(MultipartFile file, String folder, String id) throws IOException {
        String fileName = id + "_" + UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(BASE_UPLOAD_DIR + folder);
        Files.createDirectories(uploadPath);
        Files.copy(file.getInputStream(), uploadPath.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/" + folder + "/" + fileName;
    }
}