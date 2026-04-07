package car_rental.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class IdGenerator {

    public static String simple(String prefix, long count) {
        String seq = String.format("%04d", count + 1);
        return prefix + "-" + seq;
    }

    public static String withDate(String prefix, long count) {
        String date = LocalDate.now()
                .format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String seq = String.format("%03d", count + 1);
        return prefix + "-" + date + "-" + seq;
    }

}
