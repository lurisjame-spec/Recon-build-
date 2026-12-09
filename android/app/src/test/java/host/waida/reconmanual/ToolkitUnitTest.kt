package host.waida.reconmanual

import org.junit.Assert.assertEquals
import org.junit.Test

class ToolkitUnitTest {
    @Test
    fun appPackageMatchesExpectedNamespace() {
        val expectedPackage = "host.waida.reconmanual"
        assertEquals(expectedPackage, ToolkitUnitTest::class.java.`package`?.name)
    }
}
