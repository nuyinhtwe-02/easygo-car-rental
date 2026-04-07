package car_rental.service;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

    public String saveFile(MultipartFile file, String folder) throws IOException {

        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get("uploads/" + folder);
        Files.createDirectories(uploadPath);

        Files.copy(file.getInputStream(), uploadPath.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/" + folder + "/" + fileName;

    }

    public String saveLicense(MultipartFile file, String side, String customerId) throws IOException {

        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get("uploads/licenses/" + customerId + "/" + side);
        Files.createDirectories(uploadPath);

        Files.copy(file.getInputStream(), uploadPath.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/licenses/" + customerId + "/" + side + "/" + fileName;
    }

    public Path loadFile(String folder, String fileName) {
        return Paths.get("uploads/" + folder).resolve(fileName);
    }

    public void deleteFile(String filePath) throws IOException {
        Path path = Paths.get(filePath.substring(1));
        Files.deleteIfExists(path);
    }

    public String saveFileWithId(
            MultipartFile file,
            String folder,
            String id) throws IOException {

        String fileName = id + "_"
                + UUID.randomUUID() + "_"
                + file.getOriginalFilename();

        Path uploadPath = Paths.get("uploads/" + folder);
        Files.createDirectories(uploadPath);
        Files.copy(file.getInputStream(),
                uploadPath.resolve(fileName),
                StandardCopyOption.REPLACE_EXISTING);

        return "/uploads/" + folder + "/" + fileName;
    }

}
